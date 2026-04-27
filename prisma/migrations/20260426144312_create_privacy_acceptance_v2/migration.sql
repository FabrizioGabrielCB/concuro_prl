/*
  Warnings:

  - You are about to drop the column `accepted` on the `ConsentimientoDatos` table. All the data in the column will be lost.
  - You are about to drop the column `acceptedAt` on the `ConsentimientoDatos` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `ConsentimientoDatos` DROP COLUMN `accepted`,
    DROP COLUMN `acceptedAt`;
