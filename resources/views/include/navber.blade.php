   <div class="nav-scroller py-1 mb-3 border-bottom">
        <nav class="nav nav-underline justify-content-between">
          @foreach($category as $item)
@if($item->id == 3)
                    <a class="nav-item nav-link link-body-emphasis active" href="/"
                    >
@else
                    <a class="nav-item nav-link link-body-emphasis active" href="/content-more/{{ $item->id }}"
                    >
@endif
         {{ $item->name }}</a
          >
            @endforeach
          </nav>
      </div>

