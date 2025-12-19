<?php

/** @var \App\Model\Comment[] $comments */
/** @var \App\Service\Router $router */

use App\Model\Post;

$title = 'Comments List';
$bodyClass = 'index';

ob_start(); ?>

    <h1>Comments List</h1>

    <a href="<?= $router->generatePath('comment-create') ?>">Create new</a>

    <ul class="index-list">
        <?php foreach ($comments as $comment): ?>
            <?php $post = Post::find($comment->getPostId()); ?>

            <li>
                <strong>
                    <?= htmlspecialchars($comment->getAuthor()) ?>
                </strong>
                —
                <em>
                    post:
                    <?php if ($post): ?>
                        <a href="<?= $router->generatePath('post-show', ['id' => $post->getId()]) ?>">
                            <?= htmlspecialchars($post->getSubject()) ?>
                        </a>
                    <?php else: ?>
                        (unknown post)
                    <?php endif; ?>
                </em>

                <ul class="action-list">
                    <li>
                        <a href="<?= $router->generatePath('comment-show', ['id' => $comment->getId()]) ?>">
                            Details
                        </a>
                    </li>
                    <li>
                        <a href="<?= $router->generatePath('comment-edit', ['id' => $comment->getId()]) ?>">
                            Edit
                        </a>
                    </li>
                </ul>
            </li>
        <?php endforeach; ?>
    </ul>

<?php
$main = ob_get_clean();
include __DIR__ . DIRECTORY_SEPARATOR . '..' . DIRECTORY_SEPARATOR . 'base.html.php';
