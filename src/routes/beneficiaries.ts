import { Router } from "express";
import { BeneficiaryController } from "../controllers/beneficiaryController";

const router = Router();

// Beneficiary management routes
router.post("/", BeneficiaryController.createBeneficiary);
router.get("/:id", BeneficiaryController.getBeneficiaryById);
router.get("/user/:user_id", BeneficiaryController.getUserBeneficiaries);
router.get(
  "/user/:user_id/favorites",
  BeneficiaryController.getFavoriteBeneficiaries
);
router.get("/user/:user_id/search", BeneficiaryController.searchBeneficiaries);

// Beneficiary operations
router.patch("/:id/favorite", BeneficiaryController.updateFavoriteStatus);
router.patch("/:id/nickname", BeneficiaryController.updateNickname);
router.delete("/:id", BeneficiaryController.deleteBeneficiary);

export default router;
