exports.handler = async function(event) {
    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, body: 'Method Not Allowed' };
    }

    try {
        const { imageBase64, mimeType } = JSON.parse(event.body);

        const response = await fetch('https://api.ideogram.ai/remix', {
            method: 'POST',
            headers: {
                'Api-Key': process.env.IDEOGRAM_API_KEY,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                image_request: {
                    prompt: "The exact same garden space but completely cleared and empty. All plants, furniture, garden items and objects completely removed. Only bare soil, clear ground and the structural elements like walls, fences and paths remain. Same camera angle and perspective as the original. Photorealistic, natural daylight.",
                    model: "V_2",
                    aspect_ratio: "ASPECT_4_3",
                    magic_prompt_option: "OFF",
                    num_samples: 4
                },
                image_weight: 60,
                init_image_data: `data:${mimeType};base64,${imageBase64}`
            })
        });

        if (!response.ok) {
            const err = await response.text();
            console.error('Ideogram error:', err);
            return {
                statusCode: response.status,
                body: JSON.stringify({ error: 'Ideogram API error: ' + err })
            };
        }

        const data = await response.json();

        // Extract up to 4 image URLs from the response
        const urls = (data.data || []).slice(0, 4).map(img => img.url);

        return {
            statusCode: 200,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ urls })
        };

    } catch (err) {
        console.error('Function error:', err);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: err.message })
        };
    }
};
