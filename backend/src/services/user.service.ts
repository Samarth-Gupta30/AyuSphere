import prisma from "../utils/prisma.js";

export type UserRole =
  | "ADMIN"
  | "COORDINATOR"
  | "MONITOR";

interface GetUsersOptions {
  search?: string;
  role?: UserRole;
}

export async function getUsers(
  options: GetUsersOptions = {}
) {
  const { search, role } = options;

  const users = await prisma.user.findMany({
    where: {
      ...(role
        ? {
            role,
          }
        : {}),

      ...(search
        ? {
            OR: [
              {
                name: {
                  contains: search,
                  mode: "insensitive",
                },
              },
              {
                email: {
                  contains: search,
                  mode: "insensitive",
                },
              },
            ],
          }
        : {}),
    },

    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
    },

    orderBy: {
      name: "asc",
    },

    take: 50,
  });

  return users;
}

export async function setUserActiveStatus(
  userId: string,
  isActive: boolean
) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      isActive,
    },
  });
}