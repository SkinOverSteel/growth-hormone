import type { APIRoute } from "astro";
import { exportTrace, provenance } from "../../../lib/provenance";

export const prerender = true;

export function getStaticPaths() {
  return provenance.flatMap(entry => entry.downloads.map(({format}) => ({
    params:{file:entry.id+"."+format}, props:{id:entry.id,format},
  })));
}

export const GET: APIRoute = ({props}) => {
  const {id,format} = props as ReturnType<typeof getStaticPaths>[number]["props"];
  return new Response(exportTrace(id,format), {
    headers: { "Content-Type": (format === "csv" ? "text/csv" : "application/json") + "; charset=utf-8" },
  });
};
