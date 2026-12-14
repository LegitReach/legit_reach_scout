import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

describe("root landing preservation", () => {
  const landing = readFileSync(join(process.cwd(), "public", "landing.html"), "utf8");

  it("points the primary CTA at LegitBot on WhatsApp and adds the business CTA", () => {
    expect(landing).toContain('<a href=\\"https://wa.me/917276883594?text=Hi\\"');
    expect(landing).toContain('>SAY HI ON WHATSAPP<\\u002Fa>');
    expect(landing).toContain(
      '<a href=\\"mailto:manthan@legitreach.com?subject=LegitReach%20for%20business\\"',
    );
    expect(landing).toContain('>FOR BUSINESSES: TALK TO US<\\u002Fa>');
    expect(landing).toContain("For training institutes and teams whose customers live on WhatsApp.");
    expect(landing).not.toContain("LEGITBOT WAITLIST");
    expect(landing).not.toContain('<a href=\\"/legitbot\\"');
    expect(landing).not.toContain('>PROTOTYPE<\\u002Fa>');
  });

  it("removes KNOW MORE while keeping the pitch deck implementation", () => {
    expect(landing).toContain(
      "openDeck: (e) => { e.preventDefault(); this.setState({ deckOpen: true }); }",
    );
    expect(landing).not.toContain('>KNOW MORE<\\u002Fa>');
    expect(landing).toContain('data-screen-label=\\"Pitch Deck Modal\\"');
  });

  it("uses the current homepage line", () => {
    expect(landing).toContain("The zero-setup AI agent, right on WhatsApp.");
    expect(landing).toContain(
      "AI agents are here, but most people will never set one up. Say hi to LegitBot on WhatsApp",
    );
    expect(landing).toContain("<title>LegitReach | Zero-setup AI agent on WhatsApp</title>");
    expect(landing).not.toContain("AI for Boomers");
    expect(landing).not.toContain("Human-approved AI products");
    expect(landing).not.toContain("Yellowpages for Deep-Space");
    expect(landing).not.toContain("Deep space communication using photons");
  });

  it("retains the internal MiniReach prototype implementation", () => {
    expect(landing).toContain('data-screen-label=\\"Project MiniReach Modal\\"');
    expect(landing).toContain('>PROJECT MINIREACH<\\u002Fspan>');
    expect(landing).toContain("MiniReach replicates it at small scale");
    expect(landing).toContain(
      'openModal: (e) => { e.preventDefault(); this.setState({ modalOpen: true }); }',
    );
  });

  describe("SEO and GEO", () => {
    const shell = landing.slice(0, landing.indexOf('<script type="__bundler/template">'));

    it("gives non-JS crawlers the title, canonical, preview tags and structured data", () => {
      expect(shell).toContain('<html lang="en">');
      expect(shell).toContain("<title>LegitReach | Zero-setup AI agent on WhatsApp</title>");
      expect(shell).toContain('<link rel="canonical" href="https://www.legitreach.com/">');
      expect(shell).toContain('<meta property="og:image" content="https://www.legitreach.com/og-legitbot-whatsapp.png">');
      expect(shell).toContain('<meta name="twitter:title" content="LegitReach | Zero-setup AI agent on WhatsApp">');
      const ld = shell.match(/<script type="application\/ld\+json">(.*?)<\/script>/);
      expect(ld).not.toBeNull();
      const types = JSON.parse(ld![1])["@graph"].map((n: { "@type": string }) => n["@type"]);
      expect(types).toEqual(["Organization", "WebSite", "SoftwareApplication"]);
    });

    it("puts the homepage copy in the initial HTML", () => {
      expect(shell).toContain("<h2>The zero-setup AI agent, right on WhatsApp.</h2>");
      expect(shell).toContain('<a href="https://wa.me/917276883594?text=Hi">Say hi on WhatsApp</a>');
      expect(shell).not.toContain("This page requires JavaScript");
    });

    it("keeps the canonical and structured data after the page unpacks", () => {
      expect(landing).toContain('<link rel=\\"canonical\\" href=\\"https://www.legitreach.com/\\">');
      expect(landing).toContain('<script type=\\"application/ld+json\\">');
    });

    it("ships llms.txt and the preview image", () => {
      expect(existsSync(join(process.cwd(), "public", "og-legitbot-whatsapp.png"))).toBe(true);
      const llms = readFileSync(join(process.cwd(), "public", "llms.txt"), "utf8");
      expect(llms).toMatch(/^# LegitReach\n\n> /);
      expect(llms).toContain("https://wa.me/917276883594?text=Hi");
    });
  });
});
