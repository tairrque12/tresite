import { describe, expect, it } from "vitest";
import { buildStructuredDataGraph, SITE_URL } from "../structured-data";

type GraphNode = Record<string, unknown>;

function parseGraph(): { context: string; nodes: GraphNode[] } {
  const raw = buildStructuredDataGraph();
  expect(raw["@context"]).toBe("https://schema.org");
  const nodes = raw["@graph"] as GraphNode[];
  expect(Array.isArray(nodes)).toBe(true);
  return { context: raw["@context"] as string, nodes };
}

function nodeByType(nodes: GraphNode[], type: string): GraphNode {
  const found = nodes.find((node) => node["@type"] === type);
  expect(found, `missing @type ${type}`).toBeDefined();
  return found!;
}

describe("buildStructuredDataGraph", () => {
  it("produces JSON that parses cleanly with Organization, WebSite, and SportsEvent", () => {
    const serialized = JSON.stringify(buildStructuredDataGraph());
    expect(() => JSON.parse(serialized)).not.toThrow();

    const { nodes } = parseGraph();
    expect(nodes).toHaveLength(3);

    const organization = nodeByType(nodes, "Organization");
    expect(organization.name).toBe("Story's Signal Caller Summit");
    expect(organization.url).toBe(SITE_URL);
    expect(organization.email).toBe("cliffstoryiii@gmail.com");

    const website = nodeByType(nodes, "WebSite");
    expect(website.url).toBe(SITE_URL);
    expect(website.publisher).toEqual({
      "@id": `${SITE_URL}/#organization`,
    });

    const event = nodeByType(nodes, "SportsEvent");
    expect(event.startDate).toBe("2026-07-18");
    expect(event.typicalAgeRange).toBe("6th to 12th grade");

    const location = event.location as GraphNode;
    expect(location["@type"]).toBe("Place");
    expect(location.name).toBe(
      "Story Field at Morgan Washburn Stadium, Lanett"
    );

    const address = location.address as GraphNode;
    expect(address.addressLocality).toBe("Lanett");
    expect(address.addressRegion).toBe("AL");

    const offers = event.offers as GraphNode;
    expect(offers.price).toBe("25");
    expect(offers.priceCurrency).toBe("USD");

    expect(event.organizer).toEqual({ "@id": `${SITE_URL}/#organization` });
  });

  it("does not include sameAs without verified social URLs in the repo", () => {
    const { nodes } = parseGraph();
    const organization = nodeByType(nodes, "Organization");
    expect(organization.sameAs).toBeUndefined();
  });
});