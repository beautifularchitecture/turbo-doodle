CREATE TABLE `discounts` (
	`code` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`value` integer NOT NULL,
	`min_cents` integer DEFAULT 0 NOT NULL,
	`starts_on` text,
	`ends_on` text,
	`max_uses` integer,
	`used` integer DEFAULT 0 NOT NULL,
	`once` integer DEFAULT false NOT NULL,
	`is_on` integer DEFAULT false NOT NULL,
	CONSTRAINT "discounts_not_overused" CHECK("discounts"."max_uses" is null or "discounts"."used" <= "discounts"."max_uses")
);
--> statement-breakpoint
CREATE TABLE `festivals` (
	`slug` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`intro` text NOT NULL,
	`photo` text,
	`photo_alt` text NOT NULL,
	`pieces` text NOT NULL,
	`starts_on` text NOT NULL,
	`ends_on` text NOT NULL,
	`order_by` text,
	`is_on` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE `gift_cards` (
	`id` text PRIMARY KEY NOT NULL,
	`request_id` text NOT NULL,
	`code_hash` text,
	`ending` text DEFAULT '' NOT NULL,
	`status` text NOT NULL,
	`start_cents` integer NOT NULL,
	`left_cents` integer NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`payment_id` text,
	`created_at` integer NOT NULL,
	CONSTRAINT "gift_cards_not_negative" CHECK("gift_cards"."left_cents" >= 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `gift_cards_request_id_unique` ON `gift_cards` (`request_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `gift_cards_code_hash_unique` ON `gift_cards` (`code_hash`);--> statement-breakpoint
CREATE INDEX `gift_cards_payment` ON `gift_cards` (`payment_id`);--> statement-breakpoint
CREATE TABLE `reviews` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`order_id` text NOT NULL,
	`user_id` text NOT NULL,
	`name` text NOT NULL,
	`stars` integer NOT NULL,
	`text` text NOT NULL,
	`status` text DEFAULT 'waiting' NOT NULL,
	`reason` text DEFAULT '' NOT NULL,
	`reply` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `reviews_once` ON `reviews` (`order_id`,`slug`);--> statement-breakpoint
CREATE INDEX `reviews_slug` ON `reviews` (`slug`);--> statement-breakpoint
CREATE INDEX `reviews_user` ON `reviews` (`user_id`);--> statement-breakpoint
ALTER TABLE `orders` ADD `discount_code` text;--> statement-breakpoint
ALTER TABLE `orders` ADD `discount_cents` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `orders` ADD `gift_card_id` text;--> statement-breakpoint
ALTER TABLE `orders` ADD `gift_cents` integer DEFAULT 0 NOT NULL;