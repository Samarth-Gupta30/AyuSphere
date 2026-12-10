import prisma from "../utils/prisma.js";
import { SiteStatus } from "@prisma/client";

export interface CreateSiteInput {
  trialId: string;
  name: string;
  city: string;
  address?: string;
  status?: SiteStatus;
}

export interface UpdateSiteInput {
  name?: string;
  city?: string;
  address?: string;
  status?: SiteStatus;
}

export async function createSiteService(
  data: CreateSiteInput,
  userId: string
) {
  const trialExists = await prisma.trial.findUnique({
    where: { id: data.trialId },
  });

  if (!trialExists) {
    throw new Error("Target trial not found.");
  }

  return await prisma.$transaction(async (tx) => {
    const site = await tx.site.create({
      data,
      include: {
        trial: {
          select: {
            id: true,
            title: true,
            trialCode: true,
          },
        },
      },
    });

    await tx.auditLog.create({
      data: {
        action: "SITE_CREATED",
        performedById: userId,
        trialId: data.trialId,
        siteId: site.id,
      },
    });

    return site;
  });
}

export async function getAllSitesService(
  trialId: string | undefined,
  userId: string,
  role: string
) {
  const where =
    role === "ADMIN"
      ? trialId
        ? { trialId }
        : {}
      : {
          ...(trialId ? { trialId } : {}),
          trial: {
            members: {
              some: {
                userId,
              },
            },
          },
        };

  return await prisma.site.findMany({
    where,
    include: {
      trial: {
        select: {
          id: true,
          title: true,
          trialCode: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}


export async function getSiteByIdService(id: string) {
  const site = await prisma.site.findUnique({
    where: { id },
    include: {
      trial: true,
    },
  });

  if (!site) {
    throw new Error("Site not found.");
  }

  return site;
}

export async function updateSiteService(
  id: string,
  data: UpdateSiteInput,
  userId: string
) {
  const existingSite = await getSiteByIdService(id);

  return await prisma.$transaction(async (tx) => {
    const updatedSite = await tx.site.update({
      where: { id },
      data,
    });

    await tx.auditLog.create({
      data: {
        action: "SITE_UPDATED",
        performedById: userId,
        trialId: existingSite.trialId,
        siteId: updatedSite.id,
      },
    });

    return updatedSite;
  });
}

export async function deleteSiteService(
  id: string,
  userId: string
) {
  const existingSite = await getSiteByIdService(id);

  return await prisma.$transaction(async (tx) => {
    const updatedSite = await tx.site.update({
      where: { id },
      data: {
        status: "INACTIVE",
      },
    });

    await tx.auditLog.create({
      data: {
        action: "SITE_DELETED",
        performedById: userId,
        trialId: existingSite.trialId,
        siteId: existingSite.id,
      },
    });

    return updatedSite;
  });
}
