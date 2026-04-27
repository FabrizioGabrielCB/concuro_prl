/*
  Warnings:

  - A unique constraint covering the columns `[numeroSorteo]` on the table `Respuestas` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `Respuestas` ADD COLUMN `numeroSorteo` VARCHAR(191) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `Respuestas_numeroSorteo_key` ON `Respuestas`(`numeroSorteo`);
