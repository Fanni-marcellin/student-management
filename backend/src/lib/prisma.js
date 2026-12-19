// Instance unique de Prisma, partagée par tous les contrôleurs.
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default prisma;
