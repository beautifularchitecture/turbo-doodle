CREATE TABLE `expenses` (
	`id` text PRIMARY KEY NOT NULL,
	`day` text NOT NULL,
	`undone` integer DEFAULT false NOT NULL,
	`added_by` text NOT NULL,
	`added_at` integer NOT NULL,
	`kind` text NOT NULL,
	`what` text NOT NULL,
	`cents` integer NOT NULL,
	`paid_by` text DEFAULT '' NOT NULL,
	`repaid` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE INDEX `expenses_day` ON `expenses` (`day`);--> statement-breakpoint
CREATE TABLE `receipts` (
	`expense_id` text PRIMARY KEY NOT NULL,
	`type` text NOT NULL,
	`data` text NOT NULL,
	FOREIGN KEY (`expense_id`) REFERENCES `expenses`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `stall_sales` (
	`id` text PRIMARY KEY NOT NULL,
	`day` text NOT NULL,
	`undone` integer DEFAULT false NOT NULL,
	`added_by` text NOT NULL,
	`added_at` integer NOT NULL,
	`place` text NOT NULL,
	`payment` text NOT NULL,
	`lines` text NOT NULL,
	`total_cents` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `stall_sales_day` ON `stall_sales` (`day`);--> statement-breakpoint
CREATE TABLE `stock_moves` (
	`id` text PRIMARY KEY NOT NULL,
	`day` text NOT NULL,
	`undone` integer DEFAULT false NOT NULL,
	`added_by` text NOT NULL,
	`added_at` integer NOT NULL,
	`slug` text NOT NULL,
	`option` text DEFAULT '' NOT NULL,
	`kind` text NOT NULL,
	`change` integer NOT NULL,
	`cost_cents` integer,
	`note` text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE INDEX `stock_moves_day` ON `stock_moves` (`day`);