import { describe, it, expect } from "vitest";
import { escHtml } from "@/lib/email";
describe("e-mail", () => { it("escapa HTML (evita injeção em convites)", () => expect(escHtml('<b onclick="x">&')).toBe("&lt;b onclick=&quot;x&quot;&gt;&amp;")); });
