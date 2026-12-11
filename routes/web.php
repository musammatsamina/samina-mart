<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthManager;

Route::get('/login', [AuthManager::class,'login'])->name('login');
Route::post('/login', [AuthManager::class,'loginPost'])->name('sign-in.post');

Route::get('/sign-up',[AuthManager::class,'registration'])->name('sign-up');
Route::post('/sign-up',[AuthManager::class,'signupPost'])->name('sign-up.post');
Route::get('/logout', [AuthManager::class,'logout'])->name('logout');
Route::get('/logout', [AuthManager::class,'logout'])->name('logout');
Route::get('/', [AuthManager::class,'about'])->name('about');
Route::get('/content-more/{id}', [AuthManager::class,'contentMore'])->name('content-more');
Route::get('/content-detail/{id}', [AuthManager::class,'contentDetail'])->name('content-detail');

Route::group(['middleware' => 'auth'], function () {

    Route::get('/profile', [AuthManager::class, 'profile'])->name('profile');
	Route::get('/content',[AuthManager::class,'content'])->name('content');
	Route::post('/content',[AuthManager::class,'contentPost'])->name('content.post');
    Route::get('/content-list',[AuthManager::class,'contentList'])->name('content-list');
    Route::get('/content-edit/{id}',[AuthManager::class,'contentEdit'])->name('content-edit');
    Route::post('/content-update',[AuthManager::class,'contentUpdate'])->name('content-update');
    Route::get('/content-delete/{id}',[AuthManager::class,'contentDelete'])->name('content-delete');

});
