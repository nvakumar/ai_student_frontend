export async function registerFace(idToken) {
  const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/register_face_local`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${idToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ duration: 2.0 }),
  });

  return res.json();
}

export async function scanFaceMatch(idToken) {
  const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/scan_match`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${idToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ duration: 2.0, threshold: 0.60 }),
  });

  return res.json();
}
