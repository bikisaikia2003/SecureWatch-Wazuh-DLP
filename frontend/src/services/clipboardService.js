//clipboardService.js



const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

export const getClipboardEvents = async (size = 100) => {
  const response = await fetch(
    `${API_URL}/api/clipboard-events?size=${size}`
  );

  if (!response.ok) {
    throw new Error("Unable to fetch clipboard events");
  }

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.message || "Clipboard API failed");
  }

  return {
    events: result.data || [],
    total: result.total || 0,
  };
};
