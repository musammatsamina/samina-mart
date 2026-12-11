@extends('layout')
@section('title','Content List')
@section('content')
  <section class="d-flex align-items-center py-4 bg-body-tertiary">
    <main class="container col-6 m-auto">
        <img
            class="col-12 mb-4 text-centerer"
            src="../assets/img/samina_mart.png"
            alt=""
            width=""
            height=""
        />

        <center class="h1">Content List</center>
		 <div class="mt-5">
            @if($errors->any())
                <div class="col-12">
                    @foreach($errors->all() as $error)
                        <div class="alert alert-danger">{{$error}}</div>
                    @endforeach
                </div>
            @endif

            @if(session()->has('failure'))
                <div class="alert alert-danger">{{session('failure')}}</div>
            @endif
            @if(session()->has('success'))
                <div class="alert alert-success">{{session('success')}}</div>
            @endif
        </div>
		<div>
			<table class="table table-striped ">
  <thead>
    <tr>
      <th scope="col">#</th>
      <th scope="col">Title</th>
        <th scope="col">Updated</th>
        <th scope="col">Category</th>
      <th scope="col">Date</th>
	  <th scope="col">Edit</th>
      <th scope="col">Delete</th>
    </tr>
  </thead>
			@foreach($content_list as $content)
  <tbody>
    <tr>
      <th scope="row">{{ $content->id }}</th>
      <td>{{ $content->title }}</td>
        <td>
            {{ $content->name }}
        </td>

        <td>
              {{$content->category_name }}
      </td>
      <td> {{ $content->date->format("d-m-Y") }}</td>
	  <td><a href="content-edit/{{ $content->id }}">Edit </a></td>
      <td><a href="content-delete/{{ $content->id }}">Delete </a></td>

    </tr>
  </tbody>
			@endforeach

</table>
</div>
	</main>

  </section>

@endsection
