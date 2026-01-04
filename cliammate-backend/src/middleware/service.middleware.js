export const protectPythonService = (req, res, next) => {
    // Get the key from the request header
    const apiKey = req.headers['x-api-key'];

    // Compare it with a secret stored in your .env file
    if (!apiKey || apiKey !== process.env.PYTHON_SERVICE_KEY) {
        return res.status(401).json({ 
            message: "Unauthorized: Invalid or missing Python Service Key" 
        });
    }

    next();
};