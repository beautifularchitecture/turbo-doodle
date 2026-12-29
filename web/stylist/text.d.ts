/** Cloudflare's build reads .txt files in as plain text. */
declare module "*.txt" {
  const text: string;
  export default text;
}
