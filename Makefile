# Short names for .brig/run.sh, which runs the game, the city and Claude Code
# in a Brig sandbox. See docs/brig.md. Everything else is an npm script.
#
#   make brig                  the game and the city, then Claude Code
#   make brig ARGS=--continue  arguments for Claude Code
#   make brig-serve            the game and the city alone, with their logs
#   make brig-shell            the game and the city, then a shell
#   make brig-logs             the logs of a sandbox that is running
#   make brig-plan             what a run gets, without starting anything
#   make brig-recreate         after a change to the Brigfile or a policy
#   make brig-stop             stop the sandbox
#   make brig-rm               remove it, with its disk and its database
.PHONY: brig brig-serve brig-shell brig-logs brig-plan brig-recreate brig-stop brig-rm

brig:
	@.brig/run.sh $(ARGS)

brig-serve brig-shell brig-logs brig-plan brig-recreate brig-stop brig-rm:
	@.brig/run.sh $(@:brig-%=%)
