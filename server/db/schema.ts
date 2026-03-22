import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core'

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  name: text('name').notNull().default(''),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull()
})

export const loginTokens = sqliteTable('login_tokens', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull(),
  tokenHash: text('token_hash').notNull(),
  expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull()
})

export const sessions = sqliteTable('sessions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull(),
  sessionToken: text('session_token').notNull(),
  expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull()
})

export const cards = sqliteTable('cards', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull(),
  slug: text('slug'),
  status: text('status').notNull().default('draft'),
  templateType: text('template_type').notNull().default('generic'),
  orientation: text('orientation').notNull().default('portrait'),
  title: text('title').notNull().default(''),
  message: text('message').notNull().default(''),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
  publishedAt: integer('published_at', { mode: 'timestamp' })
})

export const cardAssets = sqliteTable('card_assets', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  cardId: integer('card_id').notNull(),
  assetType: text('asset_type').notNull(),
  assetKey: text('asset_key').notNull(),
  positionX: real('position_x').notNull().default(0),
  positionY: real('position_y').notNull().default(0),
  scale: real('scale').notNull().default(1),
  rotation: real('rotation').notNull().default(0),
  layer: integer('layer').notNull().default(0)
})

export const gameConfigs = sqliteTable('game_configs', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  cardId: integer('card_id').notNull(),
  answer: text('answer').notNull(),
  hint1: text('hint_1').notNull().default(''),
  hint2: text('hint_2').notNull().default(''),
  successTitle: text('success_title').notNull().default('You got it!'),
  successMessage: text('success_message').notNull().default('Surprise!')
})

export const uploads = sqliteTable('uploads', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull(),
  cardId: integer('card_id').notNull(),
  blobUrl: text('blob_url').notNull(),
  mimeType: text('mime_type').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull()
})
