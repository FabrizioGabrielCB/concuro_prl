-- CreateTable
CREATE TABLE `ConsentimientoDatos` (
    `id` VARCHAR(191) NOT NULL,
    `nif` VARCHAR(191) NOT NULL,
    `accepted` BOOLEAN NOT NULL DEFAULT true,
    `acceptedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `userAgent` VARCHAR(191) NULL,
    `ip` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `ConsentimientoDatos_nif_idx`(`nif`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
