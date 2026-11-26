export async function sendTelegramMessage(message: string) {
  const botToken = import.meta.env.VITE_TELEGRAM_BOT_TOKEN;
  const chatId = import.meta.env.VITE_TELEGRAM_CHAT_ID;

  if (!botToken || !chatId || botToken === 'your_bot_token_here') {
    console.error("Telegram credentials are missing in the .env file.");
    alert("Could not send Telegram message: Credentials are not configured in the .env file.");
    return false;
  }

  const url = `https://api.telegram.org/bot${botToken}/sendMessage`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
      })
    });

    if (response.ok) {
      console.log("Telegram message sent successfully!");
      return true;
    } else {
      const err = await response.json();
      console.error("Failed to send Telegram message:", err);
      alert(`Telegram Error: ${err.description || 'Unknown error'}`);
      return false;
    }
  } catch (error) {
    console.error("Network error sending Telegram message:", error);
    alert("Network error occurred while sending Telegram message.");
    return false;
  }
}
