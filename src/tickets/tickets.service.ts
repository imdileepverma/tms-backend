import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { AddCommentDto } from './dto/add-comment.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Ticket } from './schemas/ticket.schema';
import { Model, Types } from 'mongoose';

@Injectable()
export class TicketsService {

  constructor(@InjectModel(Ticket.name) private ticketModel: Model<Ticket>) { }

  async createTicket(createTicketDto: CreateTicketDto, userId: string) {

    const count = await this.ticketModel.countDocuments();
    const date = new Date()
      .toISOString()
      .slice(0, 10)
      .replace(/-/g, '');

    const ticketNumber = `TKT-${date}-${String(count + 1).padStart(4, '0')}`;

    return await this.ticketModel.create({
      ticketNumber: ticketNumber,
      title: createTicketDto.title,
      description: createTicketDto.description,
      priority: createTicketDto.priority,
      status: createTicketDto.status,
      createdBy: userId,
    });
  }

  async findAll(page: number, limit: number, status?: string, search?: string,) {
    const skip = (page - 1) * limit;

    const filter: any = {};

    // Status Filter
    if (status) {
      filter.status = status;
    }

    // Search
    if (search) {
      filter.$or = [
        {
          title: {
            $regex: search,
            $options: 'i',
          },
        },
        {
          description: {
            $regex: search,
            $options: 'i',
          },
        },
      ];
    }

    const tickets = await this.ticketModel
      .find(filter)
      .skip(skip)
      .limit(limit)
      .populate('createdBy', '_id fname lname')
      .sort({ createdAt: -1 });

    const count = await this.ticketModel.countDocuments();

    return {
      success: true,
      statusCode: 200,
      message: 'Tickets retrieved successfully',
      count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
      data: tickets,
    };
  }

  async findOne(id: string) {
    const ticket = await this.ticketModel.findOne({ _id: id })
    if (ticket) {
      return {
        success: true,
        statusCode: 200,
        message: 'Ticket retrieved successfully',
        data: ticket,
      };
    } else {
      return {
        success: false,
        statusCode: 404,
        message: 'Ticket not found',
      };
    }
  }

  async update(id: string, updateTicketDto: UpdateTicketDto) {
    const ticket = await this.ticketModel.findByIdAndUpdate(id, updateTicketDto, { new: true })
    if (ticket) {
      return {
        success: true,
        statusCode: 200,
        message: 'Ticket updated successfully',
        data: ticket,
      };
    } else {
      return {
        success: false,
        statusCode: 404,
        message: 'Ticket not found',
      };
    }
  }

  async remove(id: string) {
    const ticket = await this.ticketModel.findByIdAndDelete(id)
    if (ticket) {
      return {
        success: true,
        statusCode: 200,
        message: 'Ticket deleted successfully',
        data: ticket,
      };
    } else {
      return {
        success: false,
        statusCode: 404,
        message: 'Ticket not found',
      };
    }
  }

  async addComment(ticketId: string, userId: string, addCommentDto: AddCommentDto) {
    const ticket = await this.ticketModel.findById(ticketId);
    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    const isCreator = ticket.createdBy.toString() === userId;
    const isAssignee = ticket.assignedTo && ticket.assignedTo.toString() === userId;

    if (!isCreator && !isAssignee) {
      throw new ForbiddenException('Only the ticket creator or assignee can comment on this ticket.');
    }

    ticket.comments.push({
      user: new Types.ObjectId(userId),
      text: addCommentDto.text,
      createdAt: new Date(),
    });

    await ticket.save();

    return {
      success: true,
      statusCode: 200,
      message: 'Comment added successfully',
      data: ticket,
    };
  }
}
