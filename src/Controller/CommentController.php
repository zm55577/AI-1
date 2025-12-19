<?php
namespace App\Controller;

use App\Exception\NotFoundException;
use App\Model\Comment;
use App\Service\Router;
use App\Service\Templating;
use App\Model\Post;

class CommentController
{
    public function indexAction(Templating $templating, Router $router): ?string
    {
        $comments = Comment::findAll();
        return $templating->render('comment/index.html.php', [
            'comments' => $comments,
            'router' => $router,
        ]);
    }

    public function showAction(int $id, Templating $templating, Router $router): ?string
    {
        $comment = Comment::find($id);
        if (! $comment) {
            throw new NotFoundException("Missing comment with id $id");
        }

        return $templating->render('comment/show.html.php', [
            'comment' => $comment,
            'router' => $router,
        ]);
    }

    public function createAction(?array $requestComment, Templating $templating, Router $router): ?string
    {
        if ($requestComment) {
            $comment = Comment::fromArray($requestComment);
            $comment->save();

            $router->redirect($router->generatePath('comment-index'));
            return null;
        }

        return $templating->render('comment/create.html.php', [
            'comment' => new Comment(),
            'posts'   => Post::findAll(),
            'router'  => $router,
        ]);
    }

    public function editAction(
        int $id,
        ?array $requestComment,
        Templating $templating,
        Router $router
    ): ?string {
        $comment = Comment::find($id);
        if (! $comment) {
            throw new NotFoundException("Missing comment with id $id");
        }

        if ($requestComment) {
            $comment->fill($requestComment);
            $comment->save();

            $path = $router->generatePath('comment-index');
            $router->redirect($path);
            return null;
        }

        return $templating->render('comment/edit.html.php', [
            'comment' => $comment,
            'posts'   => Post::findAll(),
            'router'  => $router,
        ]);
    }

    public function deleteAction(int $id, Router $router): ?string
    {
        $comment = Comment::find($id);
        if (! $comment) {
            throw new NotFoundException("Missing comment with id $id");
        }

        $comment->delete();
        $router->redirect($router->generatePath('comment-index'));
        return null;
    }
}
