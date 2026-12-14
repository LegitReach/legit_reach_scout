import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

describe("robots and sitemap", () => {
  it("points crawlers at the sitemap and keeps private routes out", () => {
    const r = robots();
    expect(r.sitemap).toBe("https://www.legitreach.com/sitemap.xml");
    const rules = Array.isArray(r.rules) ? r.rules : [r.rules];
    for (const rule of rules) {
      expect(rule.allow).toBe("/");
      expect(rule.disallow).toEqual(expect.arrayContaining(["/api/", "/legitbot/admin", "/legitbot/checkout"]));
    }
    expect(rules[1].userAgent).toEqual(expect.arrayContaining(["GPTBot", "ClaudeBot", "PerplexityBot"]));
  });

  it("lists the homepage and traction page on the www host", () => {
    const urls = sitemap().map((e) => e.url);
    expect(urls[0]).toBe("https://www.legitreach.com");
    expect(urls).toContain("https://www.legitreach.com/traction");
    expect(urls.every((u) => u.startsWith("https://www.legitreach.com"))).toBe(true);
    expect(urls.some((u) => u.includes("admin") || u.includes("checkout"))).toBe(false);
  });
});
