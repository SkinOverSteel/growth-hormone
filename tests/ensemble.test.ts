import { it } from "vitest";
import { ensemble } from "../scripts/ensemble.mjs";
it("extracts archive coordinates",async()=>{
  (await ensemble()).forEach(model=>console.log("IGFTRACE"+JSON.stringify(model)));
},30000);
