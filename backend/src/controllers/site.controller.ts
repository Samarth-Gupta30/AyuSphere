import {Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware.js";

import { createSiteService, getAllSitesService, getSiteByIdService, updateSiteService, deleteSiteService } from "../services/site.service.js";

export async function createSiteController(req: AuthRequest, res: Response) {
  try {
    const site = await createSiteService(req.body, req.user!.userId);
    res.status(201).json({ success: true, data: site });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to create site.",
    });
  }
}

export async function getAllSitesController(req: AuthRequest, res: Response) {
  try {
   const trialId = typeof req.query.trialId === "string" ? req.query.trialId : undefined;
    const sites = await getAllSitesService(trialId,req.user!.userId, req.user!.role);
    res.status(200).json({ success: true, data: sites });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to fetch sites.",
    });
  }
}

export async function getSiteByIdController(req: AuthRequest, res: Response) {
  try {
    const siteId = req.params.siteId  as string;
    const site = await getSiteByIdService(siteId);
    res.status(200).json({ success: true, data: site });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error instanceof Error ? error.message : "Site not found.",
    });
  }
}

  
export async function updateSiteController(req: AuthRequest, res: Response) {
  try {
    const siteId = req.params.siteId as string;

    const site = await updateSiteService(
      siteId,
      req.body,
      req.user!.userId
    );

    res.status(200).json({
      success: true,
      data: site,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to update site.",
    });
  }
}

export async function deleteSiteController(
  req: AuthRequest,
  res: Response
) {
  try {
    const siteId = req.params.siteId as string;

    const site = await deleteSiteService(
      siteId,
      req.user!.userId
    );

    res.status(200).json({
      success: true,
      data: site,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to delete site.",
    });
  }
}