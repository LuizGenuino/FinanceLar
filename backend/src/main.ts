import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import { PrismaExceptionFilter } from './prisma/filters/prisma-exception.filter.js';

async function bootstrap() {
    const app = await NestFactory.create(AppModule, {
        instrument: ObserveInstrument,
        cors: true
    });

    const config = new DocumentBuilder()
        .setTitle('FinanceLar API')
        .setDescription('The FinanceLar API description')
        .setVersion('1.0')
        .addTag('finance')
        .build();
    const documentFactory = () => SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api', app, documentFactory);

    app.useGlobalPipes(new ValidationPipe({
        transform: true, // <-- Obrigatório para o @Transform rodar
        whitelist: true,
    }));

    app.useGlobalFilters(
        new PrismaExceptionFilter()
    )




    await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
