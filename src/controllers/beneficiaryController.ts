/// <reference path="../types/beneficiary.d.ts" />

import { Request, Response } from "express";
import { BeneficiaryModel } from "../models/Beneficiary";

export class BeneficiaryController {
  static async createBeneficiary(req: Request, res: Response): Promise<void> {
    try {
      const beneficiaryData: CreateBeneficiaryDTO = req.body;

      // Check if beneficiary already exists
      const existing = await BeneficiaryModel.findByAccountNumber(
        beneficiaryData.user_id,
        beneficiaryData.beneficiary_account_number
      );

      if (existing) {
        res.status(400).json({
          status: "error",
          message: "Beneficiary already exists",
        });
        return;
      }

      const beneficiary = await BeneficiaryModel.create(beneficiaryData);

      res.status(201).json({
        status: "success",
        message: "Beneficiary added successfully",
        data: beneficiary,
      });
    } catch (error) {
      console.error("Create beneficiary error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getBeneficiaryById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const beneficiary = await BeneficiaryModel.findById(Number(id));
      if (!beneficiary) {
        res.status(404).json({
          status: "error",
          message: "Beneficiary not found",
        });
        return;
      }

      res.status(200).json({
        status: "success",
        data: beneficiary,
      });
    } catch (error) {
      console.error("Get beneficiary error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getUserBeneficiaries(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { user_id } = req.params;

      const beneficiaries = await BeneficiaryModel.findByUserId(
        Number(user_id)
      );

      res.status(200).json({
        status: "success",
        data: beneficiaries,
      });
    } catch (error) {
      console.error("Get user beneficiaries error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getFavoriteBeneficiaries(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { user_id } = req.params;

      const beneficiaries = await BeneficiaryModel.getFavorites(
        Number(user_id)
      );

      res.status(200).json({
        status: "success",
        data: beneficiaries,
      });
    } catch (error) {
      console.error("Get favorite beneficiaries error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async searchBeneficiaries(req: Request, res: Response): Promise<void> {
    try {
      const { user_id } = req.params;
      const { search } = req.query;

      if (!search) {
        res.status(400).json({
          status: "error",
          message: "Search term is required",
        });
        return;
      }

      const beneficiaries = await BeneficiaryModel.searchByName(
        Number(user_id),
        String(search)
      );

      res.status(200).json({
        status: "success",
        data: beneficiaries,
      });
    } catch (error) {
      console.error("Search beneficiaries error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async updateFavoriteStatus(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { id } = req.params;
      const { is_favorite } = req.body;

      await BeneficiaryModel.updateFavoriteStatus(
        Number(id),
        Boolean(is_favorite)
      );

      res.status(200).json({
        status: "success",
        message: "Favorite status updated successfully",
      });
    } catch (error) {
      console.error("Update favorite status error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async updateNickname(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { nickname } = req.body;

      await BeneficiaryModel.updateNickname(Number(id), nickname);

      res.status(200).json({
        status: "success",
        message: "Nickname updated successfully",
      });
    } catch (error) {
      console.error("Update nickname error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async deleteBeneficiary(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const beneficiary = await BeneficiaryModel.findById(Number(id));
      if (!beneficiary) {
        res.status(404).json({
          status: "error",
          message: "Beneficiary not found",
        });
        return;
      }

      await BeneficiaryModel.delete(Number(id));

      res.status(200).json({
        status: "success",
        message: "Beneficiary deleted successfully",
      });
    } catch (error) {
      console.error("Delete beneficiary error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }
}
