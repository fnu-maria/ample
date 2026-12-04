# USER MANUAL 
Welcome to AMPLE!
This user guide will be helpful walk you through the steps you need to follow to Log in , allow location permissions, automatically detect and log your visits on the map, and connect you with your friends to view their public visits. 

## 1. App access
- Open the following link https://ample-app.netlify.app/ in your web brower   OR
    If you are on your mobile device, you can click the link and it will direct you to your Default browser.
-  You will be greeted by the **Login Screen**. 
- Select one account from the dropdown menu (Maria, Alex, or Sarah) and click **Login to AMPLE**.

> **Note on Location Permissions:** Your browser will immediately ask for location access. You **must click Allow or Just This Time** for the app to detect visits and show your location on the map.

## 2. Login Account
Users Alex and Sarah was created to demonstrate the social and privacy features:
- **Maria:** The primary account. Starts with no visits but will receive a friend request from Alex.
- **Alex:** Has two pre-saved visits (Gochujang - Public, CSU West Garage - Private).
- **Sarah:** Has two pre-saved public visits.

## 3. Record Visit 
1. Stay on the **Map** screen. 
2. After about 5 seconds, the app will detect your location and a **"Location Detected"** prompt will appear.
3. Click **Confirm**.
4. You can now edit the place name, add a rating (1-5), add notes, upload a photo,and  public/private.
5. Click **Save Visit**. The visit will immediately appear in your Recent Visits list and as a marker on the map.

## 4. Manage/Edit Visits
- Click on any history item or map marker to view its details.
- You can edit the notes/rating and click **Update Visit**.
- You can delete a visit by clicking the red **Delete** button.

## 5. Social Feed & Privacy
- **Friend Requests:** When you log in as Maria, Alex will send you a friend request. Click **Accept**.
- **Searching for Friends:** Go to the **Feed** tab, type a username (e.g., "sarah") in the search bar, and click **Add Friend**.
- **Feed:** Go to the Feed tab to see public visits from your friends, complete with their ratings, notes, and photos.
- **Privacy Test:** Notice that Alex's private "CSU West Garage" visit does **not** appear in Maria's feed, but his public "Gochujang" visit does.
- **Logging Out:** Click the **Logout** button in the top right to return to the login screen and switch accounts.
 #### Adding a visit manually
If you accidentally click "Dismiss" on the location prompt, or if the GPS doesn't trigger, you can log a visit manually:
1. Look at the bottom right corner of the map screen.
2. Click the floating **"+"** button.
3. The visit form will open up using your current location (or the Cleveland default) so you can enter your details.

## 6. Troubleshooting 
>Incase you encounter issues, you will find possible solutions below:

**1. The map is stuck in Cleveland State campus (or a gray screen)**
- **Cause:** Your browser blocked the location request.
- **Solution:** Click the padlock icon next to the URL in your browser, change Location permissions to "Allow," and refresh the page.

**2. The "Location Detected" prompt is not popping up**
- **Cause:** Browsers often pause GPS tracking if the device is completely stationary indoors.
- **Solution:** Move a few feet or step outside. If you are presenting, you can force the prompt by opening the Developer Tools (F12) console and typing: `document.getElementById('suggestion-modal').classList.remove('hidden')`.

**3. The image I uploaded isn't showing in the feed**
- **Cause:** You might not be friends with the person who posted it, or the post is set to Private.
- **Solution:** Check your Feed tab. If it's your own visit, remember that you do not see your own visits in your own feed (you see them on your Map).

**4. The photo is not loading (shows a broken image icon)**
- **Cause:** The file was deleted or renamed.
- **Solution:** Ensure `<name>.png` is located in the root `AMPLE` folder exactly as spelled.

**5. Why is it Default on CSU campus?**
- **Cause:** Denied Location Access. The map will automatically default to Cleveland, OH (CSU Campus) so you can still test the app's functionality.
- **Solution:** Refresh page and Allow location access, or Go to settings to enable location access.
