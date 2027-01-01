const gameDomains = { "mgm.pentafloat.com": "mgm" };

const previews = {
  "mgm": {
    title: "Mini Gears: Mayhem leaderboard",
    description: "See who has the highest score in Mini Gears: Mayhem.",
    image: "/images/mgm-preview.jpg"
  }
};

function setContent(html, name, content) {
  return html.replace(new RegExp(`(="${name}" content=")[^"]*`), `$1${content}`);
}

export default async function addLinkPreview(request, context) {
  const url = new URL(request.url);
  const gameSlug = gameDomains[url.hostname] ?? url.pathname.split("/")[1];
  const preview = previews[gameSlug];
  if (!preview)
    return;

  const response = await context.next();
  let html = await response.text();
  html = html.replace(/<title>.*<\/title>/, `<title>${preview.title}</title>`);
  html = setContent(html, "description", preview.description);
  html = setContent(html, "og:title", preview.title);
  html = setContent(html, "og:description", preview.description);
  html = setContent(html, "og:image", url.origin + preview.image);
  return new Response(html, response);
}

export const config = {
  path: "/*",
  excludedPath: ["/css/*", "/js/*", "/images/*"],
  onError: "bypass"
};
