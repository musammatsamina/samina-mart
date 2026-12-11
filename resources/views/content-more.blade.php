@extends('inner-layout')
@section('title','Content More')
@section('content')

<main class="container">
        <div class="album py-3">
           <div class="row row-cols-1 row-cols-sm-2 row-cols-md-4 g-4">
            @foreach($content_info as $content)

                <div class="col">
                    <div class="card shadow-sm">
						<img src="../storage/{{ $content->image }} " height="200" alt="thumbnail"  data-toggle="modal" 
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

                    </div>
                </div>
            @endforeach

        </div>
        </div>
	
    </main>

@endsection

