import { Router } from "express";
import { NotificationController } from "../controllers/notificationController";

const router = Router();

// Notification service routes (new)
router.post("/send", NotificationController.sendNotification);
router.post("/send/bulk", NotificationController.sendBulkNotification);
router.post("/test", NotificationController.testNotification);
router.get("/types", NotificationController.getNotificationTypes);
router.get("/template/:type", NotificationController.getNotificationTemplate);

// Traditional notification management routes
router.post("/", NotificationController.createNotification);
router.get("/:id", NotificationController.getNotificationById);
router.get("/user/:user_id", NotificationController.getUserNotifications);
router.get(
  "/user/:user_id/unread",
  NotificationController.getUnreadNotifications
);
router.get(
  "/user/:user_id/unread/count",
  NotificationController.getUnreadCount
);
router.get(
  "/user/:user_id/type/:type",
  NotificationController.getNotificationsByType
);

// Notification operations
router.patch("/:id/read", NotificationController.markAsRead);
router.patch("/user/:user_id/read-all", NotificationController.markAllAsRead);
router.delete("/:id", NotificationController.deleteNotification);

export default router;
