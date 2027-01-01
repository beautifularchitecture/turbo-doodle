CREATE TABLE `price_rules` (
	`id` integer PRIMARY KEY NOT NULL,
	`rules` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `shipments` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`type` text NOT NULL,
	`need_by` text,
	`status` text DEFAULT 'planning' NOT NULL,
	`lines` text NOT NULL,
	`shared_cents` integer NOT NULL,
	`final_cents` integer,
	`arrived_day` text,
	`added_by` text NOT NULL,
	`added_at` integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE `expenses` ADD `shipment_id` text;--> statement-breakpoint
CREATE INDEX `expenses_shipment` ON `expenses` (`shipment_id`);--> statement-breakpoint
ALTER TABLE `products` ADD `archived` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `stock_moves` ADD `shipment_id` text;--> statement-breakpoint
CREATE INDEX `stock_moves_shipment` ON `stock_moves` (`shipment_id`);