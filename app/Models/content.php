<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model as Contents;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Notifications\Notifiable;

class content extends Contents
{
    //
	 use HasFactory, Notifiable;

    protected $table = 'contents';

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'title',
        'detail',
        'category',
		'image',
		'date',
		'time',
        'created_by',
        'updated_by',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'date' => 'datetime',
            'time' => 'datetime',
        ];
    }
}
