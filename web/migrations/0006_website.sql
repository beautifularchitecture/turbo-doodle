CREATE TABLE `website` (
	`id` integer PRIMARY KEY NOT NULL,
	`edits` text NOT NULL,
	`updated_at` integer NOT NULL,
	`updated_by` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `website_publishes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`edits` text NOT NULL,
	`published_at` integer NOT NULL,
	`published_by` text NOT NULL
);
