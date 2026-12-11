@extends('inner-layout')
@section('title','Content Detail')
@section('content')

    <main class="container">
      <div class="row g-5">
        <div class="col-md-9">

		<article class="blog-post">
            <h3 class="display-6 link-body-emphasis mb-1"> {{ $content_info->title }}</h3>
            <p class="blog-post-meta">
              {{ $content_info->date->format('F j, Y') }} by  <a href="/content-more/{{ $content_info->category }}"> {{ $categoryy->name }} </a>
            </p>
             <p>
				<img class="img-fluid" src="../storage/{{ $content_info->image }} " height="" alt="">
			</p>
			<p>

            </p>
          </article>
        </div>
		<div class="col-md-3">

		</div>
        </div>
    </main>

@endsection

