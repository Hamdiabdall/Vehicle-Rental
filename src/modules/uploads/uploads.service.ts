import { Injectable, BadRequestException } from '@nestjs/common';

@Injectable()
export class UploadsService {
  handleUpload(file: any) {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    return {
      filename: file.filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      url: `/uploads/${file.filename}`,
    };
  }
}
