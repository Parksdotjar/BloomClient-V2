/// <reference types="vite/client" />

declare module "virtual:launcher-icons/*" {
  const table: import("./launcher-icons").IconTable;
  export default table;
}
