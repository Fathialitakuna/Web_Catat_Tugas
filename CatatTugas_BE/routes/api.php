<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UserController;
use App\Http\Controllers\TaskController;   
use App\Http\Controllers\GoogleCalendarController;

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

Route::post('/register', [UserController::class, 'register']);
Route::post('/login', [UserController::class, 'login']);

// Route::middleware('auth:sanctum')->group(function() {
//     Route::get('/profile', function (Request $request) {
//         return $request->user();
//     });
// });
Route::middleware('auth:sanctum')->group(function () {
Route::get("/tasks", [TaskController::class, "index"]);
Route::post("/tasks", [TaskController::class, "store"]);
Route::put("/tasks/{id}", [TaskController::class, "update"]);
Route::delete("/tasks/{id}", [TaskController::class, "destroy"]);
Route::get('/google/redirect', [GoogleCalendarController::class, 'redirect']);
Route::get('/google/callback', [GoogleCalendarController::class, 'callback']);
Route::post('/google/sync/{id}', [GoogleCalendarController::class, 'syncTask']);
});