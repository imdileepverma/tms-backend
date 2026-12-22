import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { TicketsModule } from './tickets/tickets.module';
import { LoggerModule } from 'nestjs-pino';

import { APP_INTERCEPTOR } from '@nestjs/core';
import { LoggingInterceptor } from './logging.interceptor';
import { randomUUID } from 'crypto';

@Module({
  imports: [
    AuthModule,
    UserModule,
    ConfigModule.forRoot(),
    MongooseModule.forRoot(process.env.MONGODB_URI as string),
    TicketsModule,
    LoggerModule.forRoot({
      pinoHttp: {
        genReqId: function (req: any, res: any) {
          const id = req.headers['x-log-id'] || req.headers['logid'] || randomUUID();
          req.logid = id;
          res.setHeader('x-log-id', id);
          res.setHeader('logid', id);
          return id;
        },
        // Startup/NestJS system logs → sirf console mein
        // HTTP request/response logs → console + file dono mein
        autoLogging: {
          ignore: (req: any) => req.url === '/health',
        },
        transport: {
          targets: [
            {
              // Console: sab kuch diko (startup + requests)
              target: 'pino-pretty',
              level: 'info',
              options: {
                colorize: true,
              },
            },
            {
              // File: sirf HTTP request logs (msg: 'request completed')
              // pino-roll: daily rotation, max 7 din ka data
              target: 'pino-roll',
              level: 'info',
              options: {
                file: './logs/app',
                extension: '.log',
                frequency: 'daily',
                mkdir: true,
                limit: { count: 7 },
              },
            },
          ],
        },
        serializers: {
          req(req: any) {
            return {
              logid: req.logid || req.id,
              method: req.method,
              url: req.url,
              query: req.query,
              params: req.params,
              body: req.body || req.raw?.body,
            };
          },
          res(res: any) {
            return {
              statusCode: res.statusCode,
              headers: res.headers,
              response: res.body || res.raw?.body,
            };
          },
        },
      },
    })
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
  ],
})
export class AppModule { }
