<?php

namespace App\Http\Controllers;
// use App\Mail\OrderShipped;
 use App\Mail\SendMail;
use App\Models\Category;
use App\Models\content;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
 use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Session;
use BanglaDateTime\BanglaDateTime;


class AuthManager extends Controller
{

    function login()
    {
        if (Auth::check()) {
            return redirect(route('about'));
        }
        return view('sign-in');
    }
    function registration()
    {
        if (Auth::check()) {
            return redirect(route('about'));
        }
        return view('sign-up');
    }

	function about()
    {
        $date = BanglaDateTime::create('now', 'Asia/Dhaka');
        $category = Category::all();
       $content_info = Content::offset(0)->limit(6)->get();
		//dd($category);
		return view('about', compact('category','content_info','date'));
    }

    function contentMore(Request $request)
    {
        $date = BanglaDateTime::create('now', 'Asia/Dhaka');
        $category = Category::all();
        $content_info = Content::where('category',$request->id)->limit(12)->get();
       // dd($content_info);
        return view('content-more', compact('category','content_info','date'));
    }

    function contentDetail($content_id)
    {
        $date = BanglaDateTime::create('now', 'Asia/Dhaka');
        $category = Category::all();
        $content_info = Content::where('id',$content_id)->first();
        $categoryy = Category::where('id',$content_info->category)->first();
         //dd($category);
        return view('content-detail', compact('category','categoryy','content_info','date'));
    }



    function loginPost(Request $request){
        $request->validate([
            'email'=>'required|email',
            'password'=>'required'
        ]);

        $credentials = $request->only('email', 'password');

        if (Auth::attempt($credentials)) {
            return redirect()->intended(route('about'));
        }
        return redirect(route('login'))->with('failure', 'Invalid email or password');
    }

    function signupPost(Request $request){
        $request->validate([
            'name'=>'required|string|max:255',
            'email'=>'required|email|unique:users',
            'password'=>'required'
        ]);

        $data['name'] = $request->name;
        $data['email'] = $request->email;
        $data['password'] = Hash::make($request->password);
        $user = User::create($data);

        if (!$user) {
            return redirect(route('sign-up'))->with('failure', 'Registration failed, try again later');
        }
       // set_time_limit(1800);
       // Mail::to('musammatsamina@gmail.com')->send(new SendMail($data));
        //  Mail::send('emails.mail', $data, function($message)
        //{
          //  $message
            //    ->to('musammatsamina@gmail.com')
            //    ->from('musammatsamina@gmail.com')
            //    ->subject('TEST');
      //  });

        return redirect(route('login'))->with('success', 'Registration successful, please sign in');

    }

    function profile()
    {
        return 'Hi';
    }

    function content()
    {   $categories = Category::all();

        return view('content', compact('categories'));
    }

    function contentPost(Request $request){
		$request->validate([
            'title'=>'required',
           // 'detail'=>'required',
			'category'=>'required',
            'date'=>'required|date',
			'image'=>'nullable|image|mimes:png,jpg,gif|max:2048'
        ]);

        $imagepath = null;
        if ($request->hasFile('image')) {
           $imagepath = $request->file('image')->store('photos', 'public');
        }

        $data['updated_by'] = auth()->user()->id;
        $data['title'] = $request->title;
        $data['category'] = $request->category;
        if($request->detail != null){
            $data['detail'] = $request->detail;
        }
        $data['date'] = $request->date;
		$data['time'] = $request->time;
		$data['image'] = $imagepath;
		//dd($data);
        $content = Content::create($data);

        if (!$content) {
            return redirect(route('content'))->with('failure', 'Content upload failed, try again');
        }

        return redirect(route('content'))->with('success', 'Content successfully uploaded');

    }

	function contentList()
    {
        $categories = Category::all();
       $content_list = Content::join('users', 'users.id', '=', 'contents.updated_by')
           ->join('categories', 'categories.id', '=', 'contents.category')
           ->select('contents.*', 'users.name as name','categories.name as category_name')->get();
		//dd($content_list);
		return view('content-list', compact('categories','content_list'));
    }

    function contentEdit($content_id)
    {
	   $categories = Category::all();
       $content = Content::find($content_id);
		//dd($content);
		return view('content-edit',compact('categories','content'));
    }

    function contentUpdate(Request $request){
       // dd($request);
        $request->validate([
            'title'=>'required',
          //  'detail'=>'required',
            'category'=>'required',
            'date'=>'required|date',
         //   'image'=>'nullable|image|mimes:png,jpg,gif|max:2048'
        ]);

        $imagepath = null;
        if ($request->hasFile('image')) {
           $imagepath = $request->file('image')->store('photos', 'public');
        }
        $data['updated_by'] = auth()->user()->id;
        $data['title'] = $request->title;
        $data['detail'] = $request->detail;
        $data['category'] = $request->category;
        $data['detail'] = $request->detail;
        $data['date'] = $request->date;
        $data['time'] = $request->time;
        $data['image'] = $imagepath;
       // dd($request);
        //print $data['image'];exit;
        $content = Content::find($request->id)->update($data);

        if (!$content) {
            return redirect(route('content-edit'))->with('failure', 'Content update failed, try again');
        }

        return redirect(route('content-list'))->with('success', 'Content successfully updated');

    }

    function contentDelete(Request $request)
    {
	//print $request->id;exit;
       $content = Content::find($request->id)->delete();

		 if (!$content) {
            return redirect(route('content-list'))->with('failure', 'Content delete failed, try again');
        }

        return redirect(route('content-list'))->with('success', 'Content successfully deleted');

    }

    function logout(){
        Session::flush();
        Auth::logout();
        return redirect(route('about'));
    }
}
