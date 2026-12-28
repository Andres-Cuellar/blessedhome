<?php
/**
 * Plugin Name: Blessed Home Contact
 * Description: Contact form endpoint for blessedhome.us. Stores every message in WordPress and emails the site admin.
 * Version: 1.0.0
 * Author: Blessed Home
 *
 * Install: copy this file to wp-content/mu-plugins/blessedhome-contact.php
 */

defined( 'ABSPATH' ) || exit;

/** Private inbox in WP Admin → Blessed Home Messages. */
function bh_contact_register_inbox() {
	register_post_type(
		'bh_message',
		array(
			'labels'          => array(
				'name'          => 'Blessed Home Messages',
				'singular_name' => 'Blessed Home Message',
				'menu_name'     => 'Blessed Home Messages',
			),
			'public'          => false,
			'show_ui'         => true,
			'show_in_rest'    => false,
			'menu_icon'       => 'dashicons-email-alt',
			'supports'        => array( 'title', 'editor' ),
			'capability_type' => 'post',
			'capabilities'    => array( 'create_posts' => 'do_not_allow' ),
			'map_meta_cap'    => true,
		)
	);
}
add_action( 'init', 'bh_contact_register_inbox' );

/**
 * POST /wp-json/bh/v1/contact
 * Body: { name, email, message, locale, website (honeypot) }
 */
function bh_handle_contact( WP_REST_Request $request ) {
	// Honeypot field filled in: silently accept and discard.
	if ( '' !== trim( (string) $request->get_param( 'website' ) ) ) {
		return rest_ensure_response( array( 'ok' => true ) );
	}

	$name    = sanitize_text_field( (string) $request->get_param( 'name' ) );
	$email   = sanitize_email( (string) $request->get_param( 'email' ) );
	$message = sanitize_textarea_field( (string) $request->get_param( 'message' ) );
	$locale  = 'en' === sanitize_key( (string) $request->get_param( 'locale' ) ) ? 'en' : 'es';

	if ( '' === $name || strlen( $name ) > 100 || ! is_email( $email ) || '' === $message || strlen( $message ) > 5000 ) {
		return new WP_Error( 'bh_contact_invalid', 'Please check the form fields.', array( 'status' => 400 ) );
	}

	// One message per email address every 20 seconds.
	$throttle = 'bh_contact_' . md5( strtolower( $email ) );
	if ( get_transient( $throttle ) ) {
		return new WP_Error( 'bh_contact_slow', 'Please wait a moment before sending another message.', array( 'status' => 429 ) );
	}
	set_transient( $throttle, 1, 20 );

	$post_id = wp_insert_post(
		array(
			'post_type'    => 'bh_message',
			'post_status'  => 'private',
			'post_title'   => sprintf( '%s — %s', $name, $email ),
			'post_content' => $message . "\n\n---\nIdioma: " . $locale,
		),
		true
	);

	$sent = wp_mail(
		get_option( 'admin_email' ),
		sprintf( '[Blessed Home] Nuevo mensaje de %s', $name ),
		"Nombre: {$name}\nCorreo: {$email}\nIdioma: {$locale}\n\n{$message}\n",
		array( 'Content-Type: text/plain; charset=UTF-8', "Reply-To: {$name} <{$email}>" )
	);

	if ( is_wp_error( $post_id ) && ! $sent ) {
		return new WP_Error( 'bh_contact_failed', 'The message could not be sent.', array( 'status' => 500 ) );
	}

	return rest_ensure_response( array( 'ok' => true ) );
}

add_action(
	'rest_api_init',
	function () {
		register_rest_route(
			'bh/v1',
			'/contact',
			array(
				'methods'             => WP_REST_Server::CREATABLE,
				'permission_callback' => '__return_true',
				'callback'            => 'bh_handle_contact',
			)
		);
	}
);
