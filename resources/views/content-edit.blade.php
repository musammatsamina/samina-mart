@extends('layout')
@section('title','Content Update')
@section('content')

  <section class="d-flex align-items-center py-4 bg-body-tertiary">
    <div
      class="dropdown position-fixed bottom-0 end-0 mb-3 me-3 bd-mode-toggle"
    >
      <button
        class="btn btn-bd-primary py-2 dropdown-toggle d-flex align-items-center"
        id="bd-theme"
        type="button"
        aria-expanded="false"
        data-bs-toggle="dropdown"
        aria-label="Toggle theme (auto)"
      >
        <svg class="bi my-1 theme-icon-active" aria-hidden="true">
          <use href="#circle-half"></use>
        </svg>
        <span class="visually-hidden" id="bd-theme-text">Toggle theme</span>
      </button>
      <ul
        class="dropdown-menu dropdown-menu-end shadow"
        aria-labelledby="bd-theme-text"
      >
        <li>
          <button
            type="button"
            class="dropdown-item d-flex align-items-center"
            data-bs-theme-value="light"
            aria-pressed="false"
          >
            <svg class="bi me-2 opacity-50" aria-hidden="true">
              <use href="#sun-fill"></use>
            </svg>
            Light
            <svg class="bi ms-auto d-none" aria-hidden="true">
              <use href="#check2"></use>
            </svg>
          </button>
        </li>
        <li>
          <button
            type="button"
            class="dropdown-item d-flex align-items-center"
            data-bs-theme-value="dark"
            aria-pressed="false"
          >
            <svg class="bi me-2 opacity-50" aria-hidden="true">
              <use href="#moon-stars-fill"></use>
            </svg>
            Dark
            <svg class="bi ms-auto d-none" aria-hidden="true">
              <use href="#check2"></use>
            </svg>
          </button>
        </li>
        <li>
          <button
            type="button"
            class="dropdown-item d-flex align-items-center active"
            data-bs-theme-value="auto"
            aria-pressed="true"
          >
            <svg class="bi me-2 opacity-50" aria-hidden="true">
              <use href="#circle-half"></use>
            </svg>
            Auto
            <svg class="bi ms-auto d-none" aria-hidden="true">
              <use href="#check2"></use>
            </svg>
          </button>
        </li>
      </ul>
    </div>
    <main class="container col-6 m-auto">
        <img
            class="col-12 mb-4 text-centerer"
            src="../assets/img/samina_mart.png"
            alt=""
            width=""
            height=""
        />

        <center class="h1">Content Update</center>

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

        <form class="form-horizontal" action="{{ route('content-update') }}"  method="post" enctype="multipart/form-data">
		<input type="hidden" name="id" value="{{ $content->id }}" >
          @csrf
			<div>

              <?php
            //   Laravel and mysql db connection
              //  if (DB::connection()->getPdo()){
              //      echo "Successfully connect to ".DB::connection()->getDatabaseName();
                // }
              ?>
          </div>

        <div class="form-field">
  <label for="exampleFormControlSelect2" class="form-label">Category</label>
  <select class="form-control" name="category" id="exampleFormControlSelect2">
    <option value="">Choose one category…</option>
    @foreach($categories as $category)
          <option {{ ($category->id == $content->category)  ? 'selected' : ''}} value="{{ htmlspecialchars($category->id) }}">{{ htmlspecialchars($category->name) }}</option>
    @endforeach
  </select>
</div>
		<div class="form-field">
         <label for="sizesInputLarge" class="form-label">Title</label>
			<input class="form-control form-control-lg" value="{{ $content->title  }}" type="text" id="sizesInputLarge" name="title" placeholder="Title" aria-label="Large input title">
		</div>
        <div class="form-field">
          <label class="form-label" for="exampleFormControlTextarea2">Detail</label>
        <textarea
            type="detail"
			value="{{ $content->detail }}"
            class="form-control"
            name="detail"
            placeholder="Detail"
			rows="4"
           >{{ $content->detail }}</textarea>
          </div>
        <div class="form-field">
          <label class="form-label" for="date">Date</label>

			<input type="date" class="form-control" name="date" aria-label="Date picker" value="{{ $content->date->format('Y-m-d')}}" >
			<input type="time" class="form-control" name="time" aria-label="Time picker" value="{{ $content->time->format('H:s')  }}" >
		</div>
            <div class="form-field">
                <label for="formFileLg" class="form-label">Content Image</label>
                <input class="form-control form-control-lg" name="image" id="formFileLg" type="file">
            </div>


            <div class="form-field"> <br>
        <button class="btn btn-primary w-50 py-2" type="submit">
          Update
        </button>
       </div>
	   <p class="mt-5 mb-3 text-body-secondary">&copy; 2017–2026</p>
      </form>
    </main>

  </section>

@endsection
