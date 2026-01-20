# MongoDB Atlas Setup Guide

## How to Get Your MongoDB Atlas Connection String

### Step 1: Create MongoDB Atlas Account
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up for a free account (M0 tier is free forever)
3. Verify your email

### Step 2: Create a Cluster
1. Click "Build a Cluster" or "Create"
2. Choose "Shared" (Free tier)
3. Select your preferred cloud provider and region
4. Click "Create Cluster" (takes 3-5 minutes)

### Step 3: Create Database User
1. Go to "Database Access" in left sidebar
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Create username and password (save these!)
5. Set "Database User Privileges" to "Read and write to any database"
6. Click "Add User"

### Step 4: Whitelist IP Address
1. Go to "Network Access" in left sidebar
2. Click "Add IP Address"
3. Click "Allow Access from Anywhere" (or add your specific IP)
4. Click "Confirm"

### Step 5: Get Connection String
1. Go to "Database" (or "Clusters") in left sidebar
2. Click "Connect" button on your cluster
3. Choose "Connect your application"
4. Select "Node.js" as driver and latest version
5. Copy the connection string (looks like):
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

### Step 6: Update Your .env File
Replace the `MONGODB_URI` in your `.env` file with your connection string:

```env
MONGODB_URI=mongodb+srv://yourusername:yourpassword@cluster0.xxxxx.mongodb.net/greymatter?retryWrites=true&w=majority
```

**Important:**
- Replace `<username>` with your database username
- Replace `<password>` with your database password
- Add `/greymatter` before the `?` to specify the database name
- Remove `<>` brackets

### Example:
If your username is `admin` and password is `Pass123!`, your connection string would be:
```env
MONGODB_URI=mongodb+srv://admin:Pass123!@cluster0.abcde.mongodb.net/greymatter?retryWrites=true&w=majority
```

### Step 7: Test Connection
After updating the `.env` file:
```bash
cd backend
npm run dev
```

You should see:
```
Server running on port 5000
Connected to MongoDB
```

## Troubleshooting

### Error: "Bad auth: Authentication failed"
- Double-check username and password
- Make sure password is URL-encoded if it contains special characters

### Error: "Could not connect to any servers"
- Check if IP address is whitelisted
- Make sure you're connected to the internet

### Error: "connection string is invalid"
- Verify the format matches the example above
- Ensure database name is included (e.g., `/greymatter`)

## Security Tips

✅ Never commit `.env` file to Git (it's already in `.gitignore`)
✅ Use strong passwords for database users
✅ Restrict IP access in production (don't use "Allow from Anywhere")
✅ Change JWT_SECRET to a random secure string

---

Need help? Check [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
