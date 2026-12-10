import { Router } from "express";
import { createSiteController, getAllSitesController, getSiteByIdController, updateSiteController, deleteSiteController } from "../controllers/site.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/rbac.middleware.js";
import { checkTrialAccess } from "../middleware/trialAccess.middleware.js";

const router = Router();

router.use(authenticate);



router.post("/", authorize("ADMIN", "COORDINATOR"),checkTrialAccess, createSiteController);

router.get("/", authorize("ADMIN", "COORDINATOR", "MONITOR"), getAllSitesController);

router.get("/:siteId", authorize("ADMIN", "COORDINATOR", "MONITOR"),checkTrialAccess, getSiteByIdController);

router.patch("/:siteId", authorize("ADMIN", "COORDINATOR"),checkTrialAccess, updateSiteController);

router.delete("/:siteId", authorize("ADMIN"), deleteSiteController);



export default router;