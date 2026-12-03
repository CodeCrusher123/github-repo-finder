import type { VercelRequest, VercelResponse } from "@vercel/node";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    if (!process.env.GITHUB_TOKEN) {
      return res.status(500).json({
        message: "Server environment variable GITHUB_TOKEN is missing.",
      });
    }
    const { q } = req.query;
    if (!q || typeof q !== "string") {
      return res
        .status(400)
        .json({ message: "Query parameter 'q' is required." });
    }

    const response = await fetch(
      `https://api.github.com/search/repositories?q=${encodeURIComponent(
        q as string,
      )}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
          "User-Agent": "Vite-React-App",
        },
      },
    );

    const data = await response.json();

    res.status(response.status).json(data);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch repositories",
    });
  }
}
