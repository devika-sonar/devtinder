#Devtinder APIs

authrouter
-POST/signup
-POST/login
-POST/logout


profilerouter
-GET/profile/view
-PATCH/profile/edit
-PATCH/profile/password


connectionrequestrouter
-POST/request/send/interested/:userId
-POST/request/send/ignored/:userId
-POST/request/review/accepted/:requestId
-POST/request/review/rejected/:requestId


userrouter
-GET/user/connections
-GET/user/requests/recieved
-GET/user/feed - gets you the profiles of other users on platform


status: ignore,interested,accepted,rejected