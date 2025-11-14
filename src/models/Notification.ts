import { dbQuery, dbInsert } from '../config/db';

export class NotificationModel {
  static async create(notificationData: CreateNotificationDTO): Promise<Notification> {
    const insertId = await dbInsert(
      `INSERT INTO notifications (
        user_id, title, message, notification_type, related_transaction_id,
        priority, is_read
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        notificationData.user_id,
        notificationData.title,
        notificationData.message,
        notificationData.notification_type,
        notificationData.related_transaction_id,
        notificationData.priority || 'medium',
        false,
      ]
    );

    return this.findById(insertId) as Promise<Notification>;
  }

  static async findById(id: number): Promise<Notification | null> {
    const rows = await dbQuery<Notification>(
      'SELECT * FROM notifications WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  }

  static async findByUserId(
    userId: number,
    limit: number = 50,
    offset: number = 0
  ): Promise<Notification[]> {
    const rows = await dbQuery<Notification>(
      `SELECT * FROM notifications 
       WHERE user_id = ? 
       ORDER BY created_at DESC 
       LIMIT ? OFFSET ?`,
      [userId, limit, offset]
    );
    return rows;
  }

  static async getUnreadCount(userId: number): Promise<number> {
    const rows = await dbQuery<{ count: number }>(
      'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = FALSE',
      [userId]
    );
    return rows[0]?.count || 0;
  }

  static async getUnreadNotifications(
    userId: number,
    limit: number = 20
  ): Promise<Notification[]> {
    const rows = await dbQuery<Notification>(
      `SELECT * FROM notifications 
       WHERE user_id = ? AND is_read = FALSE 
       ORDER BY created_at DESC 
       LIMIT ?`,
      [userId, limit]
    );
    return rows;
  }

  static async markAsRead(id: number): Promise<void> {
    await dbQuery<any>(
      'UPDATE notifications SET is_read = TRUE, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [id]
    );
  }

  static async markAllAsRead(userId: number): Promise<void> {
    await dbQuery<any>(
      'UPDATE notifications SET is_read = TRUE, updated_at = CURRENT_TIMESTAMP WHERE user_id = ? AND is_read = FALSE',
      [userId]
    );
  }

  static async deleteOldNotifications(daysOld: number = 30): Promise<void> {
    await dbQuery<any>(
      'DELETE FROM notifications WHERE created_at < DATE_SUB(NOW(), INTERVAL ? DAY)',
      [daysOld]
    );
  }

  static async getByType(
    userId: number,
    notificationType: string,
    limit: number = 20
  ): Promise<Notification[]> {
    const rows = await dbQuery<Notification>(
      `SELECT * FROM notifications 
       WHERE user_id = ? AND notification_type = ? 
       ORDER BY created_at DESC 
       LIMIT ?`,
      [userId, notificationType, limit]
    );
    return rows;
  }

  static async getByPriority(
    userId: number,
    priority: 'low' | 'medium' | 'high' | 'urgent',
    limit: number = 20
  ): Promise<Notification[]> {
    const rows = await dbQuery<Notification>(
      `SELECT * FROM notifications 
       WHERE user_id = ? AND priority = ? 
       ORDER BY created_at DESC 
       LIMIT ?`,
      [userId, priority, limit]
    );
    return rows;
  }

  static async delete(id: number): Promise<void> {
    await dbQuery<any>('DELETE FROM notifications WHERE id = ?', [id]);
  }

  static async deleteByUserId(userId: number): Promise<void> {
    await dbQuery<any>('DELETE FROM notifications WHERE user_id = ?', [userId]);
  }
}