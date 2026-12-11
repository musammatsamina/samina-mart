@extends('inner-layout')
@section('title','Home')
@section('content')

<main class="container">
      <div class="mb-4 rounded text-body-emphasis">
        <div class="col-lg-12 px-0">
        <img src="../assets/img/baby-crying.webp" alt="Baby crying">
        </div>
      </div>

      <div class="album py-1 bg-body-tertiary">
        <div class="container">
          <div class="row row-cols-1 row-cols-sm-2 row-cols-md-4 g-4">
            @foreach($content_info as $content)

			<div class="col">
              <div class="card shadow-sm">
                <img src="storage/{{ $content->image }} " height="200" alt="thumbnail"  data-toggle="modal" 
        data-target="#exampleModal{{ $content->id}}" >
								
	<div class="modal fade" id="exampleModal{{ $content->id}}" tabindex="-1" 
        role="dialog" aria-labelledby="exampleModalLabel"
        aria-hidden="true">
        <div class="modal-dialog" role="document">
            <div class="modal-content">
                <div class="modal-header">
                    <!-- w-100 class so that header
                div covers 100% width of parent div -->
                    <h5 class="modal-title w-100" 
                        id="exampleModalLabel">
                        Samina Mart
                    </h5>
                    <button type="button" class="close" 
                        data-dismiss="modal" aria-label="Close">
                        <span aria-hidden="true">
                            ×
                        </span>
                    </button>
                </div>
                <!--Modal body with image-->
                <div class="modal-body">
                    <img src="../storage/{{ $content->image }}" />
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-danger" 
                        data-dismiss="modal">
                        Close
                    </button>
                </div>
            </div>
        </div>
    </div>
                  <rect width="100%" height="100%" fill="#55595c"></rect>

                <div class="card-body">
                  <h6>
                  </h6>
                <p class="card-text">

					</p>
                  <div
                    class="d-flex justify-content-between align-items-center"
                  >
                    <small class="text-body-secondary">{{ $content->date->format('F j, Y') }} &nbsp;</small>
                  </div>
                </div>
              </div>
            </div>
            @endforeach

			</div>
        </div>
      </div>

    </main>

@endsection
