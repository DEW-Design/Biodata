"use client";

import { ObservationsExplore } from "@/app/pages/observations/observations-search";

// Explore: one floating card over the map. Search areas are layers (show, hide, rename, resize, remove),
// adding one is a single menu, and the card grows a results list in place with no Search step. A switch in the
// card shows the map alone, or the map over the Species Detail Report's table of what the search found, split by
// the project page's handle, the table able to go full screen. See observations-search.tsx.
// History: the earlier second layout (a search and then a results page) was retired on 23 Oct 2026. From 6 Nov 2026
// the map alone (option 1) was compared with this "Table toggle" (option 2); on 1 Dec 2026 the designer kept option 2
// and removed option 1 and its route, CONTRACTS 4.4.
export default function ObservationsPage() {
  return <ObservationsExplore />;
}
