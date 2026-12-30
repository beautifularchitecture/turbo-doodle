CREATE TABLE `messages` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`kind` text NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`message` text NOT NULL,
	`done` integer DEFAULT false NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `stock` (
	`slug` text NOT NULL,
	`option` text DEFAULT '' NOT NULL,
	`left` integer NOT NULL,
	PRIMARY KEY(`slug`, `option`),
	CONSTRAINT "stock_not_negative" CHECK("stock"."left" >= 0)
);
--> statement-breakpoint
ALTER TABLE `orders` ADD `tracking` text;--> statement-breakpoint
ALTER TABLE `orders` ADD `stock_held` integer DEFAULT false NOT NULL;