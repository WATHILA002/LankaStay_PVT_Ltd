const WEB3FORMS_ACCESS_KEY = "b7fd917f-e206-4f4e-bc27-c2c5d8f9c1eb";

export async function sendLankaStayEmail({
  subject,
  name,
  email,
  message,
  extraDetails = {},
}) {
  try {
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        from_name: "LankaStay Alerts",
        subject,
        name: name || "LankaStay Guest",
        email: email || "wathilalk@gmail.com",
        message,
        ...extraDetails,
      }),
    });

    const data = await response.json();
    return Boolean(data.success);
  } catch (err) {
    console.error("Failed to send email via Web3Forms:", err);
    return false;
  }
}